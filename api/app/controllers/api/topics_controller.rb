module Api
  class TopicsController < ApplicationController
    def index
      topics = paginate(@current_user.topics.search(params[:q]).order(:id)).to_a
      return render json: topics if params[:q].blank?

      no_match = { "matched_note" => nil, "matched_notes_count" => 0 }
      render json: topics.map { |t| t.as_json.merge(match_info(topics).fetch(t.id, no_match)) }
    end

    def show
      render json: @current_user.topics.find(params[:id])
    end

    def create
      topic = @current_user.topics.new(topic_params)
      if topic.save
        render json: topic, status: :created
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    def update
      topic = @current_user.topics.find(params[:id])
      if topic.update(topic_params)
        render json: topic
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    def destroy
      @current_user.topics.find(params[:id]).destroy!
      head :no_content
    end

    private

    # Per Topic: how many Notes match and the first of them, so the UI can show
    # why a Topic matched. Counts in SQL for the page's Topics; only the first notes are loaded.
    def match_info(topics)
      @match_info ||= begin
        stats = Note.search(params[:q]).where(topic_id: topics.map(&:id))
                    .group(:topic_id).pluck(:topic_id, Arel.sql("COUNT(*)"), Arel.sql("MIN(notes.id)"))
        firsts = Note.where(id: stats.map(&:last)).index_by(&:topic_id)
        stats.to_h do |topic_id, count, _|
          matched_note = firsts[topic_id].slice(:id, :question, :answer)
          [ topic_id, { "matched_note" => matched_note, "matched_notes_count" => count } ]
        end
      end
    end

    def topic_params
      params.expect(topic: [ :title ])
    end
  end
end
